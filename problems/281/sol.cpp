#include <cstdio>
#include <vector>
int main(){const int N=1000000;std::vector<int>f(N+1);for(int i=0;i<=N;i++)f[i]=i;for(int i=2;i<=N;i++)if(f[i]==i)for(int j=i;j<=N;j+=i)f[j]-=f[j]/i;int q;scanf("%d",&q);while(q--){int x;scanf("%d",&x);printf("%d ",f[x]);}puts("");}
