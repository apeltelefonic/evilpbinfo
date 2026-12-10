#include <cstdio>
#include <cmath>
int main(){int q;scanf("%d",&q);while(q--){long long n;scanf("%lld",&n);long long k=(long long)sqrtl(2.0L*n);
while(k>0&&k*(k+1)/2>=n)k--;while((k+1)*(k+2)/2<n)k++;printf("%lld\n",n-k*(k+1)/2);}}
