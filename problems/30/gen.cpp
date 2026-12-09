#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("1 10 15 5");return 0;}
 const ll M=1000000000000000000LL; ll a,b,c,d;
 if(t==2){a=3;b=-2;c=4;d=8;} else if(t==3){a=5;b=5;c=5;d=5;} else if(t==4){a=-M;b=M;c=M;d=-M;} else if(t==5){a=M;b=0;c=0;d=-M;} else if(t==6){a=-M;b=-1;c=0;d=M;}
 else {ll S=t<9?100:M; a=rnd(-S,S);b=rnd(-S,S);c=rnd(-S,S);d=rnd(-S,S);}
 printf("%lld %lld %lld %lld\n",a,b,c,d);
}
