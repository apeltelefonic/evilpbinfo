#include <cstdio>
#include <vector>
int main(){const int N=1000000;std::vector<int>d(N+1,0);for(int i=1;i<=N;i++)for(int j=i;j<=N;j+=i)d[j]++;int q;scanf("%d",&q);while(q--){int x;scanf("%d",&x);printf("%d ",d[x]);}puts("");}
