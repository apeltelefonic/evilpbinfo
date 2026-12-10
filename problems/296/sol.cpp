#include <cstdio>
#include <vector>
#include <cstdlib>
int main(){int n;scanf("%d",&n);std::vector<long long>x(n),y(n);for(int i=0;i<n;i++)scanf("%lld %lld",&x[i],&y[i]);std::vector<long long>d(n,(long long)4e18);std::vector<char>in(n,0);d[0]=0;long long s=0;
for(int it=0;it<n;it++){int u=-1;for(int i=0;i<n;i++)if(!in[i]&&(u<0||d[i]<d[u]))u=i;in[u]=1;s+=d[u];for(int i=0;i<n;i++)if(!in[i]){long long w=llabs(x[u]-x[i])+llabs(y[u]-y[i]);if(w<d[i])d[i]=w;}}printf("%lld\n",s);}
