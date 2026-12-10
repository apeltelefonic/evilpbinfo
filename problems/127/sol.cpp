#include <cstdio>
int main(){long long a,b,c,x;scanf("%lld %lld %lld",&a,&b,&c);if(a>b){x=a;a=b;b=x;}if(b>c){x=b;b=c;c=x;}if(a>b){x=a;a=b;b=x;}printf("%lld %lld %lld\n",a,b,c);}
