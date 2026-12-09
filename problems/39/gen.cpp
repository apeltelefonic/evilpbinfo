#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("1 1000 666");return 0;}
 const ll M=1000000000000000000LL; ll a,b,k;
 if(t==2){a=10;b=100;k=7;} else if(t==3){a=5;b=5;k=5;} else if(t==4){a=1;b=M;k=1;} else if(t==5){a=1;b=M-1;k=M;} else if(t==6){a=M;b=M;k=M;} else {a=rnd(1,M);b=rnd(1,M);if(a>b)swap(a,b);k=rnd(1,t==7?1000:M/1000);}
 printf("%lld %lld %lld\n",a,b,k);
}
