#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*619);
if(t==1){puts("5\n1 2\n2 3\n3 4\n4 5");return 0;}
if(t==2){puts("1");return 0;}
if(t==3){puts("2\n2 1");return 0;}
int n=t<5?11:t==9?99999:100000;vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);vector<pair<int,int>>e;
for(int i=1;i<n;i++){int j=t==5||t==9?i-1:t==6?0:t==7?max(0,i-1-(int)(r()%3)):(int)(r()%i);e.push_back({p[i],p[j]});}shuffle(e.begin(),e.end(),r);
printf("%d\n",n);for(auto&x:e)printf("%d %d\n",x.first,x.second);}
