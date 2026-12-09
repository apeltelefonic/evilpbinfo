#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
int a[]={0,7,1,3,6,10,100,5050,99999,100000,(int)rnd(1,100000)}; printf("%d\n",a[t]);
}
