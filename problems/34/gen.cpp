#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("10 3");return 0;}
 ll n,k; if(t==2){n=5;k=1;} else if(t==3){n=1;k=1000000000;} else if(t==4){n=1000000000;k=1000000000;} else if(t==5){n=1000000000;k=1;} else if(t==6){n=1000000000;k=2;} else {n=rnd(1,1000000000);k=rnd(1,t==7?10:100000);}
 printf("%lld %lld\n",n,k);
}
