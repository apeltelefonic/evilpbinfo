#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("666 100");return 0;}
 ll n,k; if(t==2){n=0;k=5;} else if(t==3){n=7;k=7;} else if(t==4){n=1000000000000000000LL;k=1;} else if(t==5){n=1000000000000000000LL;k=1000000000000000000LL;} else if(t==6){n=999999999999999999LL;k=1000000000000000000LL;} else {n=rnd(0,1000000000000000000LL);k=rnd(1,t==7?100:1000000000LL);}
 printf("%lld %lld\n",n,k);
}
