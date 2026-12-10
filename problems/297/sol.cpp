#include <cstdio>
#include <vector>
#include <algorithm>
#include <functional>
int main(){int n,k;scanf("%d %d",&n,&k);std::vector<long long>x(n),y(n);for(int i=0;i<n;i++)scanf("%lld %lld",&x[i],&y[i]);std::vector<long long>d(n,(long long)4e18),w;std::vector<char>in(n,0);d[0]=0;
for(int it=0;it<n;it++){int u=-1;for(int i=0;i<n;i++)if(!in[i]&&(u<0||d[i]<d[u]))u=i;in[u]=1;if(it)w.push_back(d[u]);for(int i=0;i<n;i++)if(!in[i]){long long a=x[u]-x[i],b=y[u]-y[i];if(a*a+b*b<d[i])d[i]=a*a+b*b;}}
std::sort(w.begin(),w.end(),std::greater<long long>());printf("%lld\n",w[k-2]);}
