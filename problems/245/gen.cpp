#include <bits/stdc++.h>
using namespace std;

// arbore aleator ca vector de tati; forma: 0 aleator, 1 lant, 2 stea, 3 adanc-aleator
vector<int> rtree(mt19937&r,int n,int shape){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);vector<int>t(n+1,0);
 for(int i=1;i<n;i++){int j=shape==1?i-1:shape==2?0:shape==3?max(0,i-1-(int)(r()%5)):(int)(r()%i);t[p[i]]=p[j];}return t;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*613);
if(t==1){puts("6\n2 0 2 1 1 3");return 0;}
if(t==2){puts("1\n0");return 0;}
int n=t<5?10:100000;auto p=rtree(r,n,t==5?1:t==6?2:t==7||t==8?3:0);printf("%d\n",n);for(int i=1;i<=n;i++)printf("%d ",p[i]);puts("");}
