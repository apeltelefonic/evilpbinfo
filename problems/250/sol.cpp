#include <cstdio>
#include <vector>
int main(){int n,k;scanf("%d %d",&n,&k);std::vector<char>b(n+1,0);for(int i=0;i<k;i++){int x;scanf("%d",&x);b[x]=1;}const long long M=1000000007;std::vector<long long>d(n+1,0);d[0]=1;
for(int i=1;i<=n;i++){if(b[i])continue;for(int s=1;s<=3&&s<=i;s++)d[i]+=d[i-s];d[i]%=M;}printf("%lld\n",d[n]);}
