#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("4 5 6");return 0;}
 int a[][3]={{0},{0},{10,10,10},{2,10,10},{3,6,6},{3,5,6},{10,10,9},{1,1,1},{5,5,4},{3,3,10},{9,2,9}};
 printf("%d %d %d\n",a[t][0],a[t][1],a[t][2]);
}
