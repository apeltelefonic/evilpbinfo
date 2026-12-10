#include <cstdio>
#include <vector>
int main(){const int N=10000000;std::vector<int>sp(N+1,0);for(long long i=2;i<=N;i++)if(!sp[i])for(long long j=i;j<=N;j+=i)if(!sp[j])sp[j]=i;
int n;scanf("%d",&n);while(n--){int x;scanf("%d",&x);while(x>1){int p=sp[x],e=0;while(x%p==0){x/=p;e++;}printf("%d %d ",p,e);}puts("");}}
