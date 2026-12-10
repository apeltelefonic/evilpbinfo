#include <cstdio>
int main(){long long n,s=0;scanf("%lld",&n);for(long long i=1;i<=n;){long long q=n/i,j=n/q;s+=q*(j-i+1);i=j+1;}printf("%lld\n",s);}
