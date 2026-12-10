#include <cstdio>
#include <vector>
int main(){const int N=10000000;std::vector<bool>c(N+1,false);c[0]=c[1]=true;for(long long i=2;i*i<=N;i++)if(!c[i])for(long long j=i*i;j<=N;j+=i)c[j]=true;
std::vector<int>s(N+1,0);for(int i=1;i<=N;i++)s[i]=s[i-1]+!c[i];int q;scanf("%d",&q);while(q--){int a,b;scanf("%d %d",&a,&b);printf("%d\n",s[b]-s[a-1]);}}
